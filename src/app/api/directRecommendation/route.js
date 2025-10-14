import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const body = await request.json();
        const { criteria, credential } = body;

        const res = await fetch('https://svin.pythonanywhere.com/recommend', {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({ features: criteria, credential })
        });
        
        const json = await res.json();
        return NextResponse.json({ status: "Success", data: json }, { status: 200 })

    } catch (error) {
        console.error("Error in POST handler:", error);
    return NextResponse.json({ status: "Error", message: error.message }, { status: 500 });
    }
}