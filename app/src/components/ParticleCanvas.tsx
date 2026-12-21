import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ParticleCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const baseColorsRef = useRef<Float32Array | null>(null);
  const twinkleSeedsRef = useRef<Float32Array | null>(null);
  const twinkleSpeedsRef = useRef<Float32Array | null>(null);
  const flashIntensityRef = useRef<Float32Array | null>(null);
  const flashPhaseRef = useRef<Float32Array | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 1.5, 4);
    camera.lookAt(0, 0, 0);

    // Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // The HTML portfolio remains usable on devices without WebGL.
      return;
    }
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setClearColor(0x09090f, 0);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Particle field
    const particleCount = window.innerWidth < 768 ? 1800 : 3600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const baseColors = new Float32Array(particleCount * 3);
    const twinkleSeeds = new Float32Array(particleCount);
    const twinkleSpeeds = new Float32Array(particleCount);
    const flashIntensity = new Float32Array(particleCount);
    const flashPhase = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const particleIndex = i / 3;
      const radius = 4.5 + Math.random() * 5.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = radius * Math.cos(phi);

      const starTint = Math.random() > 0.6 ? 0xc4b5fd : 0xa5a6ff;
      const color = new THREE.Color(starTint);
      const brightness = 0.6 + Math.random() * 0.4;

      colors[i] = color.r * brightness;
      colors[i + 1] = color.g * brightness;
      colors[i + 2] = color.b * brightness;

      baseColors[i] = colors[i];
      baseColors[i + 1] = colors[i + 1];
      baseColors[i + 2] = colors[i + 2];

      twinkleSeeds[particleIndex] = Math.random() * Math.PI * 2;
      twinkleSpeeds[particleIndex] = 0.8 + Math.random() * 1.8;
      flashIntensity[particleIndex] = 0;
      flashPhase[particleIndex] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    baseColorsRef.current = baseColors;
    twinkleSeedsRef.current = twinkleSeeds;
    twinkleSpeedsRef.current = twinkleSpeeds;
    flashIntensityRef.current = flashIntensity;
    flashPhaseRef.current = flashPhase;

    // A single sprite keeps the core sharp while fading the halo on near stars.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const ctx = sprite.getContext('2d')!;
    const glow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, '#fff');
    glow.addColorStop(0.22, 'rgba(255,255,255,0.94)');
    glow.addColorStop(0.52, 'rgba(255,255,255,0.26)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 64, 64);
    const starTexture = new THREE.CanvasTexture(sprite);
    // PointsMaterial scales with viewport height. Keep stars visible in landscape.
    const starSize = (height: number) => 0.068 * (844 / Math.max(1, height)) ** 0.6;

    const material = new THREE.PointsMaterial({
      map: starTexture,
      color: 0xffffff,
      size: starSize(containerRef.current.clientHeight),
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.94,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    particlesRef.current = particles;

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Animation loop
    const clock = new THREE.Clock();
    let flashCursor = 0;
    let animationFrameId = 0;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (particlesRef.current && geometry.attributes.color && baseColorsRef.current && twinkleSeedsRef.current && twinkleSpeedsRef.current && flashIntensityRef.current && flashPhaseRef.current) {
        const positionsAttribute = geometry.attributes.position as THREE.BufferAttribute;
        const colorsAttribute = geometry.attributes.color as THREE.BufferAttribute;
        const positionsArray = positionsAttribute.array as Float32Array;
        const colorsArray = colorsAttribute.array as Float32Array;
        const baseColorsArray = baseColorsRef.current;
        const twinkleSeedsArray = twinkleSeedsRef.current;
        const twinkleSpeedsArray = twinkleSpeedsRef.current;
        const flashIntensityArray = flashIntensityRef.current;
        const flashPhaseArray = flashPhaseRef.current;

        particlesRef.current.rotation.y = elapsed * 0.08;
        particlesRef.current.rotation.x = Math.sin(elapsed * 0.12) * 0.18;

        if (Math.random() > 0.965) {
          flashCursor = (flashCursor + Math.floor(Math.random() * 11) + 3) % particleCount;
          flashIntensityArray[flashCursor] = 1;
          flashPhaseArray[flashCursor] = Math.random() * Math.PI * 2;
        }

        for (let i = 0; i < particleCount; i += 1) {
          const index = i * 3;
          const twinkle = 0.76 + Math.sin(elapsed * twinkleSpeedsArray[i] + twinkleSeedsArray[i]) * 0.22;
          const flash = flashIntensityArray[i] > 0
            ? flashIntensityArray[i] * (0.75 + 0.25 * Math.sin(elapsed * 10 + flashPhaseArray[i]))
            : 0;
          const intensity = twinkle + flash;

          colorsArray[index] = Math.min(1, baseColorsArray[index] * intensity + flash * 0.3);
          colorsArray[index + 1] = Math.min(1, baseColorsArray[index + 1] * intensity + flash * 0.28);
          colorsArray[index + 2] = Math.min(1, baseColorsArray[index + 2] * intensity + flash * 0.4);

          if (flashIntensityArray[i] > 0) {
            flashIntensityArray[i] = Math.max(0, flashIntensityArray[i] - 0.02);
          }

          positionsArray[index + 1] += Math.sin(elapsed * 0.15 + flashPhaseArray[i]) * 0.00002;
        }

        colorsAttribute.needsUpdate = true;
        positionsAttribute.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animationFrameId = requestAnimationFrame(animate);

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      material.size = starSize(height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      containerRef.current?.removeChild(renderer.domElement);
      geometry.dispose();
      starTexture.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
};

export default ParticleCanvas;
