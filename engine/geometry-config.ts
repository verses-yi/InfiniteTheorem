/** Provisional Geometry chapter tuning. Layout mathematics is separate from rewards. */
export const GEOMETRY_CONFIG={
  grid:{initialSize:3,expandedSize:4,initialCells:[3,4] as const,basePieces:3,plotPieces:4,atlasPieces:6},
  rate:{perCell:1,atlasPerCell:0.5,matchedAffinity:2},
  studies:{area:{minimum:3,reward:6},boundary:{minimum:8,reward:6},capstone:{area:4,perimeter:10,reward:16},atlas:{area:5,perimeter:12,reward:12}},
  upgrades:[
    {id:'survey-plot',name:'Survey Plot',cost:12,description:'Open a fourth tile slot for the combined area-and-boundary capstone.'},
    {id:'survey-atlas',name:'Survey Atlas',cost:16,description:'Expand to a 4 × 4 board, raise the layout limit to six tiles, and improve output per tile.'},
  ],
  affinity:{areaEngine:'balance-one',boundaryEngine:'balance-two',areaLabel:'Compact Area',boundaryLabel:'Open Boundary'},
} as const;
export type GeometryUpgradeId=typeof GEOMETRY_CONFIG.upgrades[number]['id'];
export type GeometryStudyId='area'|'boundary'|'atlas';
