export const genesisItems = [
    // Add new issue article at the top.
    /*
    Use this format to add new issue articles to the Genesis issue page.
    The "id" must be unique per article, the "path" and "to" fields should match
    the route for the article, and the "image" field should point to the cover image.
    {
      id: "[article-id]",
      title: "Article Title",
      description: "Genesis Issue",
      image: "https://cdn.indigomagazinetx.com/articlephotos/genesis/[article-id]/[image-id]",
      path: "/Issues/genesis/[article-id]",
      to: "/Issues/genesis/[article-id]",
      coverPos: "center center",
    }
    */
    {
      id: "primeval",
      title: "Primeval",
      description: "Genesis Issue",
      image: "https://cdn.indigomagazinetx.com/articlephotos/genesis/primeval/cover.webp",
      path: "/Issues/genesis/primeval",
      to: "/Issues/genesis/primeval",
      coverPos: "center center",
    },
    {
  id: "soul-searching",
  title: "Soul Searching",
  description: "Genesis Issue",
  image: "https://cdn.indigomagazinetx.com/articlephotos/genesis/soul-searching/dsc00222.webp",
  path: "/Issues/genesis/soul-searching",
  to: "/Issues/genesis/soul-searching",
  coverPos: "center center",
},
    {
      id: "ultima",
      title: "Ultima",
      description: "Genesis Issue",
      image: "https://cdn.indigomagazinetx.com/articlephotos/genesis/ultima/sunrise.webp",
      path: "/Issues/genesis/ultima",
      to: "/Issues/genesis/ultima",
      coverPos: "center center",
    },
    {
      id: "genesis-sample",
      title: "Sample",
      description: "Genesis Issue",
      // Local placeholder cover image until a Genesis cover is uploaded to the CDN
      image: "/assets/articles/trio2.JPG",
      path: "/Issues/genesis/genesisArticle",
      to: "/Issues/genesis/genesisArticle",
      coverPos: "center center",
    },
];

export default genesisItems;
