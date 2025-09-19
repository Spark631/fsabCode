"use client";

import { useState } from "react";
import Splashscreen from "@/app/componets/Splashscreen.js";
import { getDatabase, ref, onValue, get } from "firebase/database";
import { database } from "./firebaseConfig";
const currentDate = new Date();
const dayOfYear = Math.floor(
  (currentDate - new Date(currentDate.getFullYear(), 0, 0)) /
    (1000 * 60 * 60 * 24)
);
const colorsRef = ref(database, `Colorle/${dayOfYear}/Colors`);
console.log(dayOfYear);
// const colorsRef = ref(database, "Colorle/DayOne/Colors");

const colorOptions = ["Red", "Orange", "Yellow", "Green", "Blue", "Purple"];

export default function Home() {
  const [dotColors, setDotColors] = useState(Array(5).fill("gray"));
  const [rows, setRows] = useState(Array(5).fill(Array(5).fill("gray")));
  const [currentRow, setCurrentRow] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(Array(5).fill(false));
  const [gameOver, setGameOver] = useState(false);
  const [gameResult, setGameResult] = useState("");

  const handleDotClick = (index) => {
    const newShowDropdown = [...showDropdown];
    newShowDropdown[index] = !newShowDropdown[index];
    setShowDropdown(newShowDropdown);
  };

  const handleColorChange = (index, color) => {
    const newDotColors = [...dotColors];
    newDotColors[index] = color;
    setDotColors(newDotColors);

    const newShowDropdown = [...showDropdown];
    newShowDropdown[index] = false;
    setShowDropdown(newShowDropdown);
  };

  const handleSubmit = async () => {
    try {
      const snap = await get(colorsRef); // read once, not listener
      const answer = snap.val();
      let count = 0;

      for (let i = 0; i < dotColors.length; i++) {
        if (answer[i] === dotColors[i]) count++;
      }

      setCorrectCount(count);
      const allCorrect = count === dotColors.length;

      if (allCorrect) {
        setGameOver(true);
        setGameResult("win");
        return;
      }

      if (currentRow < 4) {
        const newRows = [...rows];
        newRows[currentRow] = [...dotColors];
        setRows(newRows);
        setCurrentRow((r) => r + 1); // small fix: use updater fn
        setDotColors(Array(5).fill("gray"));
      } else {
        setGameOver(true);
        setGameResult("lose");
      }
    } catch (e) {
      console.error("Failed to fetch answer:", e);
    }
  };

  // const handleSubmit = () => {
  //   let isCorrect = false;
  //   let correctCount = 0;
  //   onValue(colorsRef, (snapshot) => {
  //     const data = snapshot.val();
  //     console.log(data);
  //     console.log("hello?");
  //     for (let i = 0; i < dotColors.length; i++) {
  //       if (data[i] === dotColors[i]) {
  //         correctCount++;
  //         console.log("wegood");
  //       } else {
  //         isCorrect = false;
  //       }
  //     }
  //   });

  //   setCorrectCount(correctCount);

  //   if (isCorrect) {
  //     setGameOver(true);
  //     setGameResult("win");
  //   } else if (currentRow < 4) {
  //     const newRows = [...rows];
  //     newRows[currentRow] = [...dotColors];
  //     setRows(newRows);
  //     setCurrentRow(currentRow + 1);
  //     setDotColors(Array(5).fill("gray"));
  //   } else {
  //     setGameOver(true);
  //     setGameResult("lose");
  //   }
  // };

  if (gameOver) {
    return gameResult === "win" ? (
      <Splashscreen bgcolor={"bg-green-500"} text="YAYAYAYYAYAYY" />
    ) : (
      <Splashscreen bgcolor={"bg-red-500"} text="You failed - Womp Womp" />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="flex min-h-screen">
        <div className="flex-1 p-8">
          <h1 className="text-5xl sm:text-4xl font-bold text-gray-800 flex items-center justify-center text-center mb-8">
            <a
              href="/"
              className="hover:text-indigo-600 transition-colors duration-200"
            >
              Colorle
            </a>
          </h1>

          <div className="max-w-2xl mx-auto">
            {rows.map((rowColors, rowIndex) => (
              <div
                key={rowIndex}
                className="flex items-center justify-center space-x-4 mb-6"
              >
                {rowColors.map((color, index) => (
                  <div
                    key={index}
                    className="w-12 h-12 rounded-full shadow-md border-2 border-white transition-all duration-200 hover:scale-105"
                    style={{ backgroundColor: color }}
                  ></div>
                ))}
              </div>
            ))}

            {currentRow < 5 && (
              <div className="flex items-center justify-center space-x-4 mb-8">
                {dotColors.map((color, index) => (
                  <div key={index} className="relative">
                    <div
                      className={`w-12 h-12 rounded-full cursor-pointer shadow-md border-2 border-white transition-all duration-200 hover:scale-110 hover:shadow-lg`}
                      style={{ backgroundColor: color }}
                      onClick={() => handleDotClick(index)}
                    ></div>

                    {showDropdown[index] && (
                      <div className="absolute top-14 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 rounded-xl p-3 z-10 shadow-xl">
                        {colorOptions.map((colorOption) => (
                          <div
                            key={colorOption}
                            className="cursor-pointer px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors duration-150 text-sm font-medium"
                            onClick={() =>
                              handleColorChange(index, colorOption)
                            }
                          >
                            {colorOption}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-center mb-8">
              <button
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                onClick={handleSubmit}
              >
                Submit Answer
              </button>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
              <p className="text-gray-700 leading-relaxed text-center">
                You have to guess the right color combination in 5 tries. Every
                time you try a combination, the right hand side will tell you
                how many colors are in the right spot. The color combination
                will change every day. The bottom array of dots is where you
                will choose the color combination.
              </p>
            </div>
          </div>
        </div>

        <div className="w-1/4 flex items-center justify-center bg-gradient-to-b from-green-100 to-green-200">
          <div className="text-center">
            <div className="text-7xl font-bold text-indigo-600 mb-2">
              {correctCount} / 5
            </div>
            <p className="text-indigo-700 font-medium">Correct Colors</p>
          </div>
        </div>
      </div>
    </div>
  );
}
