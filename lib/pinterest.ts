export function buildPinterestPinCreateUrl(args: {
  pageUrl: string;
  imageUrl: string;
  description: string;
}): string {
  const u = new URL("https://www.pinterest.com/pin/create/button/");
  u.searchParams.set("url", args.pageUrl);
  u.searchParams.set("media", args.imageUrl);
  u.searchParams.set("description", args.description);
  return u.toString();
}

