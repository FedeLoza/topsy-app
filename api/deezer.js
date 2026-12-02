function escapeSearchTerm(value) {
  return value.replace(/(["\\])/g, "\\$1");
}

export default async function handler(req, res) {
  try {
    const artist =
      typeof req.query.artist === "string" ? req.query.artist.trim() : "";
    const album =
      typeof req.query.album === "string" ? req.query.album.trim() : "";
    const query =
      typeof req.query.q === "string" ? req.query.q.trim() : "";

    const searchTerms = [];
    if (artist) {
      searchTerms.push(`artist:"${escapeSearchTerm(artist)}"`);
    }
    if (album) {
      searchTerms.push(`album:"${escapeSearchTerm(album)}"`);
    }
    if (searchTerms.length === 0 && query) {
      searchTerms.push(escapeSearchTerm(query));
    }
    if (searchTerms.length === 0) {
      return res.status(400).json({ error: "Artist or album is required" });
    }

    const params = new URLSearchParams({
      q: searchTerms.join(" "),
      limit: "25",
    });
    const response = await fetch(
      `https://api.deezer.com/search/album?${params}`,
    );
    const data = await response.json();

    if (!response.ok || data.error) {
      return res.status(502).json({
        error: "Deezer album search failed",
        details: data.error?.message ?? response.statusText,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Deezer album search failed", error);
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
