type WorkProjectBase = {
  slug: string;
  title: string;
  type: string;
  description: string;
  image: string;
  imageAlt: string;
  size: string;
};

export type ImageWorkProject = WorkProjectBase & {
  format: "image";
  orientation: "landscape" | "portrait";
};

export type VideoWorkProject = WorkProjectBase & {
  format: "video";
  videoSrc?: string;
};

export type WorkProject = ImageWorkProject | VideoWorkProject;
