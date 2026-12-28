import { defineArrayMember, defineType } from "sanity";

import { urlField } from "./fields";
import { textBlock } from "./simpleBlockContent";

const embed = (name: string, title: string, placeholder: string) =>
  defineArrayMember({
    type: "object",
    name,
    title,
    fields: [
      urlField({
        name: "url",
        title: `Link naar ${title}`,
        placeholder,
        required: true,
      }),
    ],
    preview: {
      select: { url: "url" },
      prepare: ({ url }: { url?: string }) => ({ title, subtitle: url }),
    },
  });

export const artistBlockContent = defineType({
  name: "artistBlockContent",
  title: "Bio",
  type: "array",
  of: [
    textBlock,
    embed("youtube", "YouTube", "https://www.youtube.com/watch?v=…"),
    embed("soundcloud", "SoundCloud", "https://soundcloud.com/artiest/nummer"),
  ],
});
