// The soft-town render setup: neutral tone mapping, soft shadows, haze fog and a gentle bloom pass.
// Call useSoftLook() once inside <ThreeCanvas>; it takes over rendering (useFrame priority 1) and returns the bloom
// pass so a scene can set strength/threshold per shot (day 0.32/0.88, night 0.5/0.72).
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { DAY } from "./town";

export const BLOOM = { day: { strength: 0.32, threshold: 0.88, radius: 0.55 }, night: { strength: 0.5, threshold: 0.72, radius: 0.55 } };

export const useSoftLook = () => {
  const { camera, scene, gl, size } = useThree();
  const { composer, bloom } = useMemo(() => {
    gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.fog = new THREE.Fog(DAY.fog, 160, 1200);
    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));
    const b = BLOOM.day;
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), b.strength, b.radius, b.threshold);
    composer.addPass(bloom); composer.addPass(new OutputPass());
    return { composer, bloom };
  }, [gl, scene, camera]);
  useEffect(() => { composer.setPixelRatio(gl.getPixelRatio()); composer.setSize(size.width, size.height); }, [size, gl, composer]);
  useFrame(() => { composer.render(); }, 1);
  return bloom;
};
export const setBloom = (bloom: UnrealBloomPass, night: boolean) => {
  const b = night ? BLOOM.night : BLOOM.day;
  bloom.strength = b.strength; bloom.threshold = b.threshold; bloom.radius = b.radius;
};
