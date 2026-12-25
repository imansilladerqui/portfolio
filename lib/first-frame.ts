/**
 * The HTML is the same for every screen, so the server cannot know how the
 * camera frames the building on this one. This small script runs as the page
 * is parsed and frames the opening scene like the story loop will (see
 * viewBoxFor), so the building does not jump when the story starts.
 */
import { GROUND } from "@/components/atoms/geometry";
import {
  CAMERA,
  DESKTOP_MIN_WIDTH,
  START_X,
  STREET_Y,
  viewBoxFor,
} from "@/lib/story";

const settings = JSON.stringify({
  ...CAMERA,
  min: DESKTOP_MIN_WIDTH,
  phoneX: viewBoxFor(390, 844, 0, START_X, false).x,
  look: STREET_Y - CAMERA.eye,
  ground: GROUND,
});

export const FIRST_FRAME_SCRIPT = `(function(c){
var svg=document.querySelector("[data-scene]");if(!svg)return;
var stage=svg.parentElement,wide=innerWidth>=c.min,k=wide?c.desktop:c.phone;
var h=k.w*stage.clientHeight/Math.max(stage.clientWidth,1);
var max=Math.max(c.minY,c.ground+k.below+h*k.belowShare-h);
var y=Math.min(max,Math.max(c.minY,c.look-h*k.anchor));
svg.setAttribute("viewBox",[wide?c.desktopX:c.phoneX,y,k.w,h].join(" "));
})(${settings})`;
