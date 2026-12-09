/**
 * Site-wide settings and the hooks into outside services.
 *
 * Leave a value as an empty string to hide that feature. Nothing here is a
 * secret: it is all public profile information.
 */
export const site = {
  /** The public address once a domain is attached in Amplify. Used for SEO and share links. */
  url: "https://example.com",

  /** Substack publication, e.g. "https://yourname.substack.com". Powers the writing feed and subscribe box. */
  substackUrl: "",

  /** LinkedIn profile, e.g. "https://www.linkedin.com/in/yourname". */
  linkedinUrl: "",

  /**
   * LinkedIn posts to feature on the Personal page. On LinkedIn, open a post,
   * choose "..." then "Embed this post", and copy the src="..." address here.
   */
  linkedinEmbeds: [] as string[],

  /** GitHub username whose public repositories appear on the Personal page. */
  githubUser: "jayjfranklin-dev",

  /** Repositories to leave off the Personal page (e.g. this website itself). */
  githubExclude: ["public_website"],

  /** Shown as the contact address under the form. Leave empty to hide. */
  email: "",

  /** Path of the resume PDF inside /public. */
  resumePath: "/resume.pdf",
};
