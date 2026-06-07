async function test() {
  const lat = 11.4100;
  const lng = 76.6950;
  
  const query = `[out:json][timeout:25];
  (
    node["tourism"~"attraction|museum|viewpoint|gallery|zoo|theme_park"](around:20000, ${lat}, ${lng});
    way["tourism"~"attraction|museum|viewpoint|gallery|zoo|theme_park"](around:20000, ${lat}, ${lng});
    node["historic"~"monument|castle|ruins|fort"](around:20000, ${lat}, ${lng});
  );
  out tags 20;`;

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { 
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "SmartTripPlanner/1.0"
      },
      body: "data=" + encodeURIComponent(query)
    });
    const text = await res.text();
    // try to parse
    const data = JSON.parse(text);
    console.log(data.elements.map(e => e.tags.name).filter(Boolean));
  } catch (err) {
    console.error(err);
  }
}
test();
