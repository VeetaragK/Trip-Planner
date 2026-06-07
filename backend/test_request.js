async function test() {
  try {
    const res = await fetch("http://localhost:5000/api/generateTrip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        startLocation: "Delhi",
        destination: "Ooty",
        days: 3,
        people: 2,
        vehicle: "Car",
        budgetRange: "Mid-Range"
      })
    });
    const d = await res.json();
    console.log(d);
  } catch(e) {
    console.error("fetch failed", e);
  }
}
test();
