import type {
  ImageWorkProject,
  VideoWorkProject,
  WorkProject,
} from "@/features/work/types";

const imageProjects: ImageWorkProject[] = [
  {
    slug: "kindred-objects",
    title: "Kindred Objects",
    type: "Brand story · 2024",
    description:
      "A tactile introduction to everyday pieces, built around considered details and the rituals that make a house feel like home.",
    image: "/work/kindred-objects.svg",
    imageAlt: "Sculptural ceramic vessels in a warm, sunlit still life",
    size: "md:col-span-7",
    format: "image",
    orientation: "landscape",
  },
  {
    slug: "paloma-house",
    title: "Paloma House",
    type: "Social direction · 2024",
    description:
      "A more human rhythm for a considered interiors brand, from visual direction to the small moments shared between launches.",
    image: "/work/paloma-house.svg",
    imageAlt: "Quiet, sunlit interior with a curved chair and leafy branch",
    size: "md:col-span-5 md:mt-28",
    format: "image",
    orientation: "portrait",
  },
  {
    slug: "sonder-journal",
    title: "Sonder Journal",
    type: "Editorial · 2023",
    description:
      "An editorial visual language for stories about place and perspective, pairing collected imagery with thoughtful pacing.",
    image: "/work/sonder-journal.svg",
    imageAlt: "Open journal and pressed botanical details on a paper ground",
    size: "md:col-span-7 md:mt-28",
    format: "image",
    orientation: "landscape",
  },
];

const videoProjects: VideoWorkProject[] = [
  {
    slug: "studio-no-8",
    title: "Studio No. 8",
    type: "Campaign film · 2023",
    description:
      "A short-form campaign shaped around movement, texture and the creative energy of a studio in full flow.",
    image: "/work/studio-no-8.svg",
    imageAlt: "Abstract campaign-film frame with a vivid vermilion sun",
    size: "md:col-span-5",
    format: "video",
  },
];

export const workProjects: WorkProject[] = [
  imageProjects[0],
  imageProjects[1],
  videoProjects[0],
  imageProjects[2],
];
