'use client'
import Image from "next/image";
import { useState } from "react";

export default function Testing() {
  const [ dataRes, setDataRes ] = useState(null);

  const tesPredictUndirect = async() => {
    const hasil = await getPrediction("Hari ini aku mau makan yang pedas dan tinggi protein. Ditambah asam juga mungkin enak");
    console.log(hasil);
    console.log("Parse: ", JSON.parse(hasil));

    const prosesRes = await fetch('/api/directRecommendation',{
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({"criteria":JSON.parse(hasil)})
    });
    const processedRes = await prosesRes.json();
    if (prosesRes.ok) {
      setDataRes(processedRes)      
    }
  }

  const tesPredictDirect = async() => {
    const hasil2 = await fetch('/api/directRecommendation',{
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({"criteria":[1,0,0,0,0,0,0,-1,-1,-1,-1,-1,0]})
    });
    const result = await hasil2.json();
    if (hasil2.ok) {
      setDataRes(result)
      console.log(result.data.data);
      
    }
  }

  return (
    <div>
      <button onClick={'tesPredictUndirect'} className="bg-white px-5 py-2 m-4 text-black rounded-lg">TESTING Undirect</button>
      <button onClick={tesPredictDirect} className="bg-white px-5 py-2 m-4 text-black rounded-lg">TESTING Direct</button>
      
      <pre style={{ whiteSpace: "pre-wrap" }}>
        {
          dataRes ? JSON.stringify(dataRes.data.data, null, 2) : "Loading"
        }
      </pre>

    </div>
  );
}


async function getPrediction(curhatan) {
  const res = await fetch('/api/undirectRecommendation', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userShare: curhatan })
  });
  
  const json = await res.json();
  return json.result 
}

// """
// manis - 0
// asam - 1
// asin - 2
// pahit -3
// umami - 4
// pedas - 5
// sepat -  6
// lemak - 7
// protein - 8
// fat - 9
// karbo - 10
// kalori - 11
// nutrisi_flag - 12
// """