// App colours. This is the ONLY place colours are defined (emotion colours live in constants/emotions.js).
// The interface is calm paper and ink; strong colour comes only from the accent and the moods.

export const COLORS = {
  paper: '#FAF6F0', // app background (warm off-white)
  paperRaised: '#FFFDF9', // sheets, inputs, modals
  ink: '#2B2622', // main text (warm near-black)
  inkSoft: '#6B625A', // secondary text: times, counts, hints
  line: '#E7DED3', // hairline dividers between posts and sections
  lineStrong: '#988C7F', // input borders: meets WCAG 3:1 for control outlines
  accent: '#B4482F', // terracotta: primary buttons, active tab, links
  accentInk: '#FFFFFF', // text on accent buttons
  danger: '#A8321F', // delete, block, errors
  overlay: 'rgba(43, 38, 34, 0.4)', // dimmed background behind dialogs (ink at 40%)
};
