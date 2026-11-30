import { NextResponse } from 'next/server';
import { createClerkSupabaseClient, requireClerkUser } from '@/lib/supabase/server';


type RouteContext = { params: Promise<{ articleId: string }> };
type EngagementAction = 'clap' | 'repost' | 'bookmark';

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

async function getArticleId(context: RouteContext) {
  const { articleId } = await context.params;
  if (!articleId || articleId.length > 256) throw new Error('INVALID_ARTICLE_ID');
  return articleId;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const articleId = await getArticleId(context);
    const userId = await requireClerkUser();
    const supabase = await createClerkSupabaseClient();

    const [summary, clapState, repostState, bookmarkState] = await Promise.all([
      supabase.rpc('get_article_engagement', { p_article_sanity_id: articleId }).single(),
      supabase.from('article_claps').select('clap_count').eq('article_sanity_id', articleId).eq('clerk_user_id', userId).maybeSingle(),
      supabase.from('article_reposts').select('id').eq('article_sanity_id', articleId).eq('clerk_user_id', userId).maybeSingle(),
      supabase.from('article_bookmarks').select('id').eq('article_sanity_id', articleId).eq('clerk_user_id', userId).maybeSingle(),
    ]);

    const error = summary.error || clapState.error || repostState.error || bookmarkState.error;
    if (error) {
      console.error('Article engagement read failed:', error.message);
      return jsonError('Unable to load article engagement.', 500);
    }

    return NextResponse.json({
      totalClaps: Number((summary.data as { total_claps?: number } | null)?.total_claps ?? 0),
      totalReposts: Number((summary.data as { total_reposts?: number } | null)?.total_reposts ?? 0),
      userClaps: clapState.data?.clap_count ?? 0,
      hasReposted: Boolean(repostState.data),
      isBookmarked: Boolean(bookmarkState.data),
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return jsonError('Sign in to view your article activity.', 401);
    if (error instanceof Error && error.message === 'INVALID_ARTICLE_ID') return jsonError('Invalid article ID.', 400);
    console.error('Article engagement request failed:', error);
    return jsonError('Unable to load article engagement.', 500);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const articleId = await getArticleId(context);
    const userId = await requireClerkUser();
    const body = (await request.json()) as { action?: EngagementAction };
    if (!body.action || !['clap', 'repost', 'bookmark'].includes(body.action)) return jsonError('Invalid engagement action.', 400);

    const supabase = await createClerkSupabaseClient();

    if (body.action === 'clap') {
      const { data, error } = await supabase.rpc('increment_article_clap', {
        p_article_sanity_id: articleId,
        p_max_claps: 50,
      }).single();
      if (error) {
        console.error('Article clap failed:', error.message);
        return jsonError('Unable to clap for this article.', 500);
      }
      return NextResponse.json({ totalClaps: Number((data as { total_claps: number; user_claps: number }).total_claps), userClaps: (data as { total_claps: number; user_claps: number }).user_claps });
    }

    const table = body.action === 'repost' ? 'article_reposts' : 'article_bookmarks';
    const { data: existing, error: lookupError } = await supabase
      .from(table)
      .select('id')
      .eq('article_sanity_id', articleId)
      .eq('clerk_user_id', userId)
      .maybeSingle();

    if (lookupError) {
      console.error(`Article ${body.action} lookup failed:`, lookupError.message);
      return jsonError('Unable to update article activity.', 500);
    }

    if (existing) {
      const { error } = await supabase.from(table).delete().eq('id', existing.id).eq('clerk_user_id', userId);
      if (error) {
        console.error(`Article ${body.action} removal failed:`, error.message);
        return jsonError('Unable to update article activity.', 500);
      }
    } else {
      const { error } = await supabase.from(table).insert({ article_sanity_id: articleId, clerk_user_id: userId });
      if (error) {
        console.error(`Article ${body.action} insert failed:`, error.message);
        return jsonError('Unable to update article activity.', 500);
      }
    }

    if (body.action === 'repost') {
      const { data: summary, error } = await supabase.rpc('get_article_engagement', { p_article_sanity_id: articleId }).single();
      if (error) return jsonError('Activity updated, but counts could not be refreshed.', 500);
      return NextResponse.json({ hasReposted: !existing, totalReposts: Number((summary as { total_reposts?: number } | null)?.total_reposts ?? 0) });
    }

    return NextResponse.json({ isBookmarked: !existing });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHENTICATED') return jsonError('Sign in to interact with articles.', 401);
    if (error instanceof Error && error.message === 'INVALID_ARTICLE_ID') return jsonError('Invalid article ID.', 400);
    console.error('Article engagement update failed:', error);
    return jsonError('Unable to update article activity.', 500);
  }
}
