// Avatar dimensions in AR space (relative to image target)
// Y=1 = top of image, Y=-1 = bottom of image
export const AVATAR_CONFIG = {
  // Avatar plane size
  WIDTH: 0.8,
  HEIGHT: 1.0,
  // Position above the business card
  Y_OFFSET: 1.2,
  // Floating animation
  FLOAT_AMPLITUDE: 0.03,
  FLOAT_SPEED: 1.5
};

// Holographic beam effect
export const BEAM_CONFIG = {
  // Beam from card to avatar
  BOTTOM_RADIUS: 0.3,
  TOP_RADIUS: 0.15,
  HEIGHT: 0.8,
  COLOR: 0x00d4ff,
  OPACITY: 0.12,
  // Base ring on card
  RING_INNER: 0.2,
  RING_OUTER: 0.35,
  RING_OPACITY: 0.4
};

// Hologram visual effects
export const HOLOGRAM_CONFIG = {
  TINT_COLOR: { r: 0.7, g: 0.95, b: 1.0 },
  SCANLINE_FREQUENCY: 200,
  SCANLINE_SPEED: 2.0,
  GLOW_INTENSITY: 0.5,
  BASE_OPACITY: 0.9
};

// Application states
export const APP_STATES = {
  PERMISSION: 'permission',
  SCANNING: 'scanning',
  TRACKING: 'tracking',
  CONVERSATION: 'conversation'
};

// Vapi default config (used if no Assistant ID)
export const VAPI_DEFAULT_CONFIG = {
  transcriber: {
    provider: 'deepgram',
    model: 'nova-2',
    language: 'it'
  },
  model: {
    provider: 'openai',
    model: 'gpt-4o-mini',
    messages: [{
      role: 'system',
      content: `Sei il Dott. Sileno Candelaresi, Presidente del Gran Premio Internazionale di Venezia - Leone d'Oro.
Rispondi in modo professionale, cordiale e conciso (2-3 frasi).
Puoi parlare del Gran Premio, dei premi assegnati, degli eventi e della tua carriera.
Parli italiano.`
    }]
  },
  voice: {
    provider: '11labs',
    voiceId: 'pNInz6obpgDQGcFmaJgB'
  },
  firstMessage: 'Buongiorno! Sono il Dott. Sileno Candelaresi. Come posso aiutarla?'
};
