/** The donation page, such as https://ko-fi.com/yourname. */
const SUPPORT_LINK: string | null = null;

/** Without a link the button shows only while developing, so nobody can reach a page that is not yours. */
export const supportUrl = SUPPORT_LINK ?? (import.meta.env.DEV ? 'https://ko-fi.com/' : null);
