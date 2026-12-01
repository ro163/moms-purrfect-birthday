<script setup lang="ts">
import { BackSide, Color } from 'three'
import { palette } from '@/game/config/palette'

const props = withDefaults(defineProps<{ top?: string; mid?: string; bottom?: string }>(), {
  top: palette.skyTop,
  mid: palette.skyMid,
  bottom: palette.skyBottom,
})

const uniforms = {
  topColor: { value: new Color(props.top) },
  midColor: { value: new Color(props.mid) },
  bottomColor: { value: new Color(props.bottom) },
}

const vertexShader = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  uniform vec3 topColor;
  uniform vec3 midColor;
  uniform vec3 bottomColor;
  varying vec3 vDir;
  void main() {
    float h = vDir.y;
    vec3 col = mix(midColor, topColor, smoothstep(0.0, 0.7, h));
    col = mix(bottomColor, col, smoothstep(-0.25, 0.15, h));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`
</script>

<template>
  <TresMesh>
    <TresSphereGeometry :args="[90, 32, 16]" />
    <TresShaderMaterial
      :uniforms="uniforms"
      :vertex-shader="vertexShader"
      :fragment-shader="fragmentShader"
      :side="BackSide"
      :depth-write="false"
    />
  </TresMesh>
</template>