"use client";

import { useParams } from "next/navigation";
import React from "react";
import { useSelector } from "react-redux";

export default function Page(props) {
  const params = useParams();
  const id = params.id;
  const { legalData: data } = useSelector((state) => state.data);
  const item = data.find((entry) => entry._id === id);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{item.title}</h1>
      <p className="mt-4">{item.description}</p>
      <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded">
        {item.type}
      </span>
    </div>
  );
}
