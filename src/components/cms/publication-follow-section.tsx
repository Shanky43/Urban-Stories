type PublicationProfile = {
  _key?: string;
  name?: string;
  logo?: { asset?: { url?: string } };
  followers?: string;
  metadata?: string;
  description?: string;
  followUrl?: string;
  followLabel?: string;
  visible?: boolean;
  displayOrder?: number;
};

type PublicationFollowSectionProps = {
  section: {
    enabled?: boolean;
    heading?: string;
    profiles?: PublicationProfile[];
  };
};

export function PublicationFollowSection({ section }: PublicationFollowSectionProps) {
  if (section.enabled === false) return null;
  const profiles = [...(section.profiles || [])]
    .filter((profile) => profile.visible !== false)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  if (!profiles.length) return null;

  return (
    <section className="publication-follow-section" aria-label={section.heading || "Discover publications and authors"}>
      {section.heading && <h2 className="publication-follow-heading">{section.heading}</h2>}
      <div className="publication-follow-list">
        {profiles.map((profile, index) => (
          <article className="publication-follow-item" key={profile._key || `${profile.name}-${index}`}>
            <div className="publication-follow-avatar">
              {profile.logo?.asset?.url ? (
                // Sanity image URLs are resolved by the article query.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.logo.asset.url} alt={`${profile.name || "Publication"} logo`} />
              ) : <span>{profile.name?.slice(0, 1).toUpperCase() || "U"}</span>}
            </div>
            <div className="publication-follow-copy">
              <h3>{profile.name}</h3>
              {(profile.followers || profile.metadata) && (
                <p className="publication-follow-meta">
                  {profile.followers}{profile.followers && profile.metadata ? "  ·  " : ""}{profile.metadata}
                </p>
              )}
              {profile.description && <p className="publication-follow-description">{profile.description}</p>}
            </div>
            {profile.followUrl && (
              <a className="publication-follow-button" href={profile.followUrl} target="_blank" rel="noopener noreferrer">
                {profile.followLabel || "Follow"}
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
