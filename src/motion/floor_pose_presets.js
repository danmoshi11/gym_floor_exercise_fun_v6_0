/* Geometric pose defaults for the authoring tool; no reference dance asset construction. */
(function(root){'use strict';const node=typeof module==='object'&&module.exports,R=node?require('./motion_rig'):root.MotionRig,F=node?require('./floor_motion'):root.FloorMotion;
 const l2=R.math.norm(R.math.sub(R.rest.footL,R.rest.kneeL)),kx=Math.sqrt(.25-.48*.48),end=kx-l2;
 const presets={
 kneel:F.make({hip:[0,.53,0],ends:{footL:[end,.05,.12],footR:[end,.05,-.12],handL:[.1,.95,.48],handR:[.1,.95,-.48]},poles:{kneeL:[kx,.05,.12],kneeR:[kx,.05,-.12]},contacts:['kneeL','kneeR','footL','footR']}),
 seated:F.make({hip:[0,.05,0],ends:{footL:[.82,.05,.3],footR:[.5,.05,-.4],handL:[-.2,.05,.45],handR:[.2,.7,-.45]},poles:{kneeL:[.4,.4,.2],kneeR:[.25,.45,-.2]},contacts:['hip','handL']}),
 bridge:F.make({hip:[0,.8,0],angles:{lean:160*Math.PI/180},ends:{footL:[-.45,.05,.18],footR:[-.45,.05,-.18],handL:[.6,.05,.25],handR:[.6,.05,-.25]},poles:{kneeL:[-.3,.5,.2],kneeR:[-.3,.5,-.2],elbowL:[.7,.3,.3],elbowR:[.7,.3,-.3]},contacts:['footL','footR','handL','handR']}),
 side:F.make({hip:[0,.05,0],ends:{footL:[.1,.05,.95],footR:[.2,.05,-.4],handL:[.25,.05,.2],handR:[.1,.8,-.55]},poles:{kneeL:[.08,.2,.45],kneeR:[.1,.4,-.2]},contacts:['hip','handL']}),
 lunge:F.make({hip:[0,.45,0],ends:{footL:[.55,.05,.15],footR:[-.3-l2,.05,-.12],handL:[.2,1.15,.4],handR:[.2,1.15,-.4]},poles:{kneeL:[.4,.5,.15],kneeR:[-.3,.05,-.12]},contacts:['kneeR','footR','footL']}),
 back:F.make({hip:[0,.05,0],angles:{lean:Math.PI/2},ends:{footL:[-.8,.05,.2],footR:[-.8,.05,-.2],handL:[.4,.05,.7],handR:[.4,.05,-.7]},poles:{kneeL:[-.4,.4,.2],kneeR:[-.4,.4,-.2],elbowL:[.4,.3,.4],elbowR:[.4,.3,-.4]},contacts:['hip','neck']})};
const API={presets};if(node)module.exports=API;else root.FloorPosePresets=API;})(typeof window==='object'?window:globalThis);
