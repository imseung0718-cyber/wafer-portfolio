export type Project = {
  id: string;
  title: string;
  summary: string;
  description: string;
  stack: string[];
  link?: string;
};

export const projects: Project[] = [
  {
    id: "battery-aerogel-thermal",
    title: "배터리 셀 내부 에어로겔 열해석",
    summary: "에어로겔 단열재 적용에 따른 셀 내부 열 거동 분석",
    description:
      "배터리 셀 내부에 에어로겔 단열재를 적용했을 때의 열전달 특성을 ANSYS로 시뮬레이션하고, 조건별 온도 분포와 방열 성능 변화를 분석했습니다.",
    stack: ["ANSYS", "열해석", "배터리"],
  },
  {
    id: "wafer-defect-ai",
    title: "웨이퍼 불량 검출 AI 모델링",
    summary: "웨이퍼 표면 결함을 자동으로 판별하는 AI 모델",
    description:
      "웨이퍼 이미지 데이터를 기반으로 불량 패턴을 자동 검출하는 AI 모델을 설계하고, 검출 정확도를 높이기 위해 데이터 전처리와 모델 구조를 반복적으로 개선했습니다.",
    stack: ["AI 모델링", "Python", "결함 검출"],
  },
  {
    id: "power-semi-package-thermal-ai",
    title: "전력반도체 패키지 열해석 기반 불량 검증 AI",
    summary: "패키지 열해석 데이터로 불량을 예측하는 AI 모델링",
    description:
      "전력반도체 패키지의 열해석 시뮬레이션 데이터를 활용해 불량 여부를 검증하는 AI 모델을 구축하고, ANSYS 해석 결과와 모델 예측을 비교 검증했습니다.",
    stack: ["ANSYS", "열해석", "AI 모델링"],
  },
  {
    id: "ai-rookie",
    title: "AI ROOKIE 공모전",
    summary: "AI 활용 아이디어 공모전 참가",
    description:
      "AI ROOKIE 공모전에 참가하여 AI 기술을 활용한 문제 해결 아이디어를 기획하고 구현했습니다.",
    stack: ["AI 활용"],
  },
  {
    id: "semiconductor-design-contest",
    title: "반도체 설계 공모전",
    summary: "반도체 회로 설계 공모전 참가",
    description:
      "반도체 설계 공모전에 참가하여 회로 설계 및 시뮬레이션 역량을 바탕으로 과제를 수행했습니다.",
    stack: ["PSPICE", "회로 설계"],
  },
];
