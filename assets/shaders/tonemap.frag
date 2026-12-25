#version 430 core
// HDR image + bloom -> display: exposure, ACES filmic curve, sRGB encoding
in vec2 vNdc;
out vec4 FragColor;

uniform sampler2D uImage;
uniform sampler2D uBloom; // half size, bilinear upscale
uniform float uBloomStrength;
uniform float uExposure;

// Narkowicz's fit of the ACES reference curve
vec3 aces(vec3 x) {
    return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0,
                 1.0);
}

// Linear light -> what the monitor expects
vec3 srgb(vec3 c) {
    return mix(1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, 12.92 * c,
               lessThanEqual(c, vec3(0.0031308)));
}

void main() {
    vec2 uv = vNdc * 0.5 + 0.5;
    vec3 hdr = texture(uImage, uv).rgb +
               uBloomStrength * texture(uBloom, uv).rgb;
    FragColor = vec4(srgb(aces(hdr * uExposure)), 1.0);
}
