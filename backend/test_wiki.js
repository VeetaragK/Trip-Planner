async function test() {
  const lat = 11.4100;
  const lng = 76.6950;
  try {
    const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=10000&gslimit=20&format=json`);
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}
test();
