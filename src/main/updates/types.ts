export type TReleaseAsset = { name: string; browser_download_url: string };

export type TRelease = { tag_name: string; assets: TReleaseAsset[] };

export type TUpdate = { version: string; name: string; url: string };
