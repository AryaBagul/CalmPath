export async function fetchRoutine(level) {
    const response = await fetch("http://localhost:5000/api/routine", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ level }),
    });

    if (!response.ok) {
        throw new Error("Failed to fetch routine");
    }

    return response.json();
}
