'use client';

import CloudContainer from "../models/Cloud";
import StarsContainer from "../models/Stars";
import WindowModel from "../models/WindowModel";
import TextWindow from "./TextWindow";

export default function Hero() {
  return (
    <>
      <StarsContainer />
      <CloudContainer />
      <group position={[0, -25, 5.69]}>
        <pointLight position={[1, 1, -2.5]} intensity={60} distance={10} />
        <WindowModel />
        <TextWindow />
      </group>
    </>
  );
}
