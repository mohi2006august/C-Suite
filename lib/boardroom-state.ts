export type CameraPreset = "hero" | "calls" | "warmup" | "twodays" | "trophy" | "chair";

export interface BoardroomSharedState {
  cameraPreset: CameraPreset;
  activeStation: number; // 0: Research, 1: Production, 2: Pricing, 3: Marketing, 4: Loans
  nameplateName: string;
  nameplateCollege: string;
  conveyorBoost: number;
  trophyActive: boolean;
}

export const boardroomState: BoardroomSharedState = {
  cameraPreset: "hero",
  activeStation: 0,
  nameplateName: "",
  nameplateCollege: "",
  conveyorBoost: 0,
  trophyActive: false,
};

export function triggerBoardroomBoost(amount = 1.6) {
  boardroomState.conveyorBoost = Math.min(3, boardroomState.conveyorBoost + amount);
}
