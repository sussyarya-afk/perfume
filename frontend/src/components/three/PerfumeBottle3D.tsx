"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import type { BottleStyle } from "@/types/perfume";

interface BottleProps {
  title?: string;
  subtitle?: string;
  volumeLabel?: string;
  liquidColor?: string;
  capFinish?: string;
  bottleStyle?: BottleStyle;
  interactiveOrbit?: boolean;
  scrollProgress?: number;
  reducedMotion?: boolean;
}

function createLabelTexture(
  title: string,
  subtitle: string,
  volumeLabel: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Satin deep forest green plaque
    ctx.fillStyle = "#033C34";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer & inner golden hairlines
    ctx.strokeStyle = "#FFB800";
    ctx.lineWidth = 5;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.strokeStyle = "rgba(255, 184, 0, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    // Subtle 4-point star emblem matching Nextora crest
    const cx = canvas.width / 2;
    const cy = 92;
    ctx.fillStyle = "#FFB800";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.quadraticCurveTo(cx + 4, cy - 4, cx + 18, cy);
    ctx.quadraticCurveTo(cx + 4, cy + 4, cx, cy + 18);
    ctx.quadraticCurveTo(cx - 4, cy + 4, cx - 18, cy);
    ctx.quadraticCurveTo(cx - 4, cy - 4, cx, cy - 18);
    ctx.fill();

    // Brand wordmark
    ctx.fillStyle = "#FFB800";
    ctx.textAlign = "center";
    ctx.font = "600 22px Georgia, serif";
    ctx.fillText("N E X T O R A", cx, 148);
    ctx.font = "500 13px sans-serif";
    ctx.fillStyle = "rgba(246, 242, 233, 0.78)";
    ctx.fillText("P A R F U M S", cx, 174);

    // Divider hairline
    ctx.strokeStyle = "rgba(255, 184, 0, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(116, 206);
    ctx.lineTo(canvas.width - 116, 206);
    ctx.stroke();

    // Fragrance Title (wrapped cleanly)
    ctx.fillStyle = "#F6F2E9";
    ctx.font = "600 40px Georgia, serif";
    const words = title.toUpperCase().split(" ");
    const lines: string[] = [];
    let currentLine = "";
    for (const w of words) {
      const test = currentLine ? `${currentLine} ${w}` : w;
      if (ctx.measureText(test).width > 360) {
        if (currentLine) lines.push(currentLine);
        currentLine = w;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) lines.push(currentLine);

    const startY = lines.length > 1 ? 286 : 316;
    lines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, cx, startY + idx * 50);
    });

    // Subtitle
    ctx.fillStyle = "rgba(255, 184, 0, 0.88)";
    ctx.font = "400 18px Georgia, serif";
    ctx.fillText(subtitle.slice(0, 36), cx, 466);

    // Volume / Concentration footer
    ctx.strokeStyle = "rgba(255, 184, 0, 0.35)";
    ctx.beginPath();
    ctx.moveTo(146, 514);
    ctx.lineTo(canvas.width - 146, 514);
    ctx.stroke();

    ctx.fillStyle = "#F6F2E9";
    ctx.font = "500 17px monospace";
    ctx.fillText(volumeLabel.toUpperCase(), cx, 558);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function FlaconAssembly({
  title = "Marj Oud Imperial",
  subtitle = "Extrait de Parfum",
  volumeLabel = "50ML · 1.7 FL.OZ",
  liquidColor = "#D48C17",
  capFinish = "#FFB800",
  bottleStyle = "prism",
  interactiveOrbit = false,
  scrollProgress = 0,
  reducedMotion = false,
}: BottleProps) {
  const groupRef = useRef<THREE.Group>(null);
  const labelTex = useMemo(
    () => createLabelTexture(title, subtitle, volumeLabel),
    [title, subtitle, volumeLabel]
  );

  useEffect(() => {
    return () => {
      labelTex.dispose();
    };
  }, [labelTex]);

  const dimensions = useMemo(() => {
    switch (bottleStyle) {
      case "discovery":
        return { w: 0.78, h: 2.75, d: 0.78, radius: 16, capH: 0.72, isCyl: true };
      case "attar":
        return { w: 1.25, h: 1.9, d: 0.9, radius: 8, capH: 0.95, isCyl: false };
      case "monolith":
        return { w: 1.72, h: 2.35, d: 0.92, radius: 6, capH: 0.82, isCyl: false };
      case "prism":
      default:
        return { w: 1.82, h: 2.28, d: 0.96, radius: 6, capH: 0.78, isCyl: false };
    }
  }, [bottleStyle]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (reducedMotion) {
      groupRef.current.rotation.y = scrollProgress * Math.PI * 0.85;
      return;
    }

    if (!interactiveOrbit) {
      const targetRotY =
        state.pointer.x * 0.55 +
        scrollProgress * Math.PI * 1.1 +
        Math.sin(state.clock.elapsedTime * 0.45) * 0.14;
      const targetRotX = -state.pointer.y * 0.18 + 0.06;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 3.8)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 3.8)
      );
    }
  });

  const isMonolith = bottleStyle === "monolith";

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>
      {/* Outer Heavy Crystal Glass Body */}
      {dimensions.isCyl ? (
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[0.42, 0.42, dimensions.h, 48]} />
          <meshPhysicalMaterial
            color="#f8f6ef"
            transmission={0.9}
            thickness={0.85}
            ior={1.52}
            roughness={0.05}
            metalness={0.02}
            clearcoat={1}
            clearcoatRoughness={0.04}
            attenuationColor={liquidColor}
            attenuationDistance={2.2}
            envMapIntensity={1.6}
          />
        </mesh>
      ) : (
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[dimensions.w, dimensions.h, dimensions.d]} />
          <meshPhysicalMaterial
            color={isMonolith ? "#14211e" : "#fbfaf6"}
            transmission={isMonolith ? 0.52 : 0.92}
            thickness={1.2}
            ior={1.53}
            roughness={isMonolith ? 0.12 : 0.04}
            metalness={isMonolith ? 0.12 : 0}
            clearcoat={1}
            clearcoatRoughness={0.03}
            attenuationColor={liquidColor}
            attenuationDistance={isMonolith ? 0.9 : 1.75}
            envMapIntensity={1.75}
          />
        </mesh>
      )}

      {/* Thick Chamfered Glass Heel / Base */}
      {!dimensions.isCyl && (
        <mesh position={[0, -dimensions.h / 2 + 0.16, 0]} receiveShadow>
          <boxGeometry
            args={[dimensions.w * 0.94, 0.28, dimensions.d * 0.92]}
          />
          <meshPhysicalMaterial
            color="#e9e4d7"
            transmission={0.85}
            ior={1.54}
            roughness={0.06}
            thickness={1.5}
          />
        </mesh>
      )}

      {/* Inner Fragrance Liquid Core */}
      {dimensions.isCyl ? (
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.34, 0.34, dimensions.h * 0.78, 36]} />
          <meshPhysicalMaterial
            color={liquidColor}
            transmission={0.48}
            roughness={0.08}
            ior={1.36}
            thickness={0.7}
            attenuationColor={liquidColor}
            attenuationDistance={1.1}
          />
        </mesh>
      ) : (
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry
            args={[
              dimensions.w * 0.84,
              dimensions.h * 0.74,
              dimensions.d * 0.76,
            ]}
          />
          <meshPhysicalMaterial
            color={liquidColor}
            transmission={0.55}
            roughness={0.08}
            ior={1.36}
            thickness={0.9}
            attenuationColor={liquidColor}
            attenuationDistance={1.2}
          />
        </mesh>
      )}

      {/* Internal Atomizer Dip Tube */}
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.022, 0.022, dimensions.h * 0.86, 16]} />
        <meshStandardMaterial
          color="#d8c89e"
          metalness={0.55}
          roughness={0.3}
          transparent
          opacity={0.72}
        />
      </mesh>

      {/* Front Architectural Sunken Label Plaque */}
      {!dimensions.isCyl && (
        <mesh position={[0, 0.04, dimensions.d / 2 + 0.012]}>
          <planeGeometry args={[dimensions.w * 0.62, dimensions.h * 0.64]} />
          <meshStandardMaterial
            map={labelTex}
            roughness={0.38}
            metalness={0.18}
          />
        </mesh>
      )}

      {/* Brushed Gold Atomizer Collar */}
      <mesh position={[0, dimensions.h / 2 + 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.31, 0.28, 40]} />
        <meshStandardMaterial
          color="#FFB800"
          metalness={0.94}
          roughness={0.2}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Atomizer Micro-Ring */}
      <mesh position={[0, dimensions.h / 2 + 0.28, 0]}>
        <cylinderGeometry args={[0.275, 0.275, 0.04, 40]} />
        <meshStandardMaterial color="#033C34" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Weighted Magnetic Cap or Crystal Finial */}
      {bottleStyle === "attar" ? (
        <group position={[0, dimensions.h / 2 + 0.62, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.34, 0.68, 8]} />
            <meshStandardMaterial
              color={capFinish}
              metalness={0.95}
              roughness={0.16}
            />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial
              color="#FFB800"
              metalness={0.95}
              roughness={0.14}
            />
          </mesh>
        </group>
      ) : (
        <group position={[0, dimensions.h / 2 + 0.28 + dimensions.capH / 2, 0]}>
          <mesh castShadow>
            <cylinderGeometry
              args={[
                dimensions.isCyl ? 0.38 : 0.42,
                dimensions.isCyl ? 0.38 : 0.44,
                dimensions.capH,
                48,
              ]}
            />
            <meshStandardMaterial
              color={capFinish}
              metalness={0.94}
              roughness={isMonolith ? 0.36 : 0.18}
              envMapIntensity={1.5}
            />
          </mesh>
          {/* Cap Crown Medallion */}
          <mesh position={[0, dimensions.capH / 2 + 0.015, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.03, 36]} />
            <meshStandardMaterial
              color="#033C34"
              metalness={0.45}
              roughness={0.28}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function PerfumeBottle3D(props: BottleProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  return (
    <div className="relative h-full w-full select-none">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.25, 5.4], fov: 36 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.45} color="#FAF8F3" />
        <spotLight
          position={[4.5, 6.5, 5.2]}
          angle={0.35}
          penumbra={0.8}
          intensity={2.6}
          color="#FFF5D6"
          castShadow
        />
        <spotLight
          position={[-4.5, 2.5, -3.5]}
          angle={0.45}
          penumbra={0.9}
          intensity={1.9}
          color="#FFB800"
        />
        <pointLight position={[0, -2.2, 2.5]} intensity={0.85} color="#0A6658" />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={3.5}
            color="#FFF4D6"
            position={[3, 2, 4]}
            scale={[2.2, 6, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFB800"
            position={[-4, 1.5, 1.5]}
            scale={[1.5, 5.5, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.8}
            color="#FAF8F3"
            position={[0, 5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={3.5}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#033C34"
            position={[0, -3, -3]}
            scale={[6, 3, 1]}
          />
        </Environment>

        {reducedMotion ? (
          <FlaconAssembly {...props} reducedMotion />
        ) : (
          <Float
            speed={1.4}
            rotationIntensity={0.08}
            floatIntensity={0.22}
            floatingRange={[-0.08, 0.08]}
          >
            <FlaconAssembly {...props} reducedMotion={false} />
          </Float>
        )}

        {!reducedMotion && (
          <Sparkles
            count={28}
            scale={[4.2, 4.2, 2.4]}
            size={1.6}
            speed={0.25}
            opacity={0.45}
            color="#FFB800"
          />
        )}

        <ContactShadows
          position={[0, -1.78, 0]}
          opacity={0.55}
          scale={5.5}
          blur={2.4}
          far={2.6}
          color="#011713"
        />

        {props.interactiveOrbit && (
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={3.6}
            maxDistance={7.5}
            minPolarAngle={Math.PI / 3.4}
            maxPolarAngle={Math.PI / 1.75}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.65}
          />
        )}
      </Canvas>
    </div>
  );
}

