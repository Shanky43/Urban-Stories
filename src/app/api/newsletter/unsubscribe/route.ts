import {NextRequest,NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {getWriteClient} from "@/lib/sanity/write-client";
import {createClient} from "@supabase/supabase-js";
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
export async function GET(request:NextRequest){const token=request.nextUrl.searchParams.get("token");if(!token||!/^[a-f0-9]{64}$/.test(token))return NextResponse.json({error:"Invalid unsubscribe link."},{status:400});try{const client=getWriteClient();const item=await client.fetch<{_id:string}|null>('*[_type=="newsletterSubscriber"&&unsubscribeTokenHash==$token][0]{_id}',{token:hash(token)} as never);if(!item)return NextResponse.json({error:"This unsubscribe link is invalid or has already been used."},{status:404});await client.patch(item._id).set({status:"unsubscribed",unsubscribedAt:new Date().toISOString()}).unset(["unsubscribeTokenHash"]).commit();
const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if(supabaseUrl&&supabaseKey){const supabase=createClient(supabaseUrl,supabaseKey,{auth:{persistSession:false,autoRefreshToken:false}});const {error}=await supabase.rpc("unsubscribe_newsletter_subscription",{p_unsubscribe_token_hash:hash(token)});if(error)console.error("Newsletter Supabase unsubscribe sync failed",error);}
return NextResponse.redirect(new URL("/?newsletter=unsubscribed",request.url));}catch(error){console.error("Newsletter unsubscribe failed",error);return NextResponse.json({error:"Unable to unsubscribe right now."},{status:503});}}
