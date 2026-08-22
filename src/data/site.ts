export const site = {
  name: "임재승",
  role: "Electronics Engineering Student",
  tagline: "회로와 실리콘 사이, 무언가를 만드는 사람",
  location: "South Korea",
  email: "imseung0718@gmail.com",
  github: "https://github.com/imseung0718-cyber",
  linkedin: "",
  about: [
    "전자공학부 3학년으로, BMS(배터리 관리 시스템)와 전력반도체를 연구하는 EDCL 연구실에서 활동하고 있습니다.",
    "회로 설계와 열해석, AI 모델링을 넘나들며 전력 소자가 실제로 어떻게 동작하고 발열하며 고장 나는지를 파고드는 데 관심이 많습니다. 시뮬레이션으로 검증하고, 데이터로 증명하고, 결과를 실제 설계에 반영하는 과정을 좋아합니다.",
  ],
  skills: [
    {
      category: "회로 설계",
      items: ["PSPICE", "아날로그/전력 회로 설계", "회로 시뮬레이션"],
    },
    {
      category: "열해석 / 시뮬레이션",
      items: ["ANSYS", "열해석(Thermal Analysis)", "패키지 신뢰성 해석"],
    },
    {
      category: "AI / 데이터",
      items: ["AI 모델링", "결함 검출(Defect Detection)", "AI 활용 워크플로우"],
    },
    {
      category: "도구",
      items: ["Python", "Git"],
    },
  ],
} as const;
