import { defineArrayMember, defineType } from "sanity";

import { linkAnnotation } from "./fields";

export const textBlock = defineArrayMember({
  type: "block",
  styles: [{ title: "Gewoon", value: "normal" }],
  lists: [],
  marks: {
    decorators: [
      { title: "Vet", value: "strong" },
      { title: "Cursief", value: "em" },
    ],
    annotations: [linkAnnotation],
  },
});

export const simpleBlockContent = defineType({
  name: "simpleBlockContent",
  title: "Tekst",
  type: "array",
  of: [textBlock],
});
