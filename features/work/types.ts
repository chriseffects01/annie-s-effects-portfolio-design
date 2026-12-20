export type WorkProject = {
  id: string;
  slug: string;
  title: string;
  type: string;
  description: string;
  image: string;
  imageAlt: string;
  size: string;
  format: "image" | "video";
  orientation: "landscape" | "portrait";
  videoSrc?: string;
};
