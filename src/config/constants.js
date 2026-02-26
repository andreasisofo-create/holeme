// Avatar dimensions in AR space (relative to image target)
// Y=1 = top of image, Y=-1 = bottom of image
export const AVATAR_CONFIG = {
  WIDTH: 2.0,
  HEIGHT: 1.0,
  // Distance above the card (in ImageTracker Z units)
  Y_OFFSET: 0.8,
  FLOAT_AMPLITUDE: 0.025,
  FLOAT_SPEED: 1.5
};

// Light beam — narrow at card, wide at avatar (like a spotlight)
export const BEAM_CONFIG = {
  BOTTOM_RADIUS: 0.08,
  TOP_RADIUS: 0.5,
  HEIGHT: 0.8,
  COLOR: 0x00d4ff,
  OPACITY: 0.15,
  RING_INNER: 0.08,
  RING_OUTER: 0.15,
  RING_OPACITY: 0.5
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
