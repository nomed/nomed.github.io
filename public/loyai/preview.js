"use strict";
(() => {
  const get = id => document.getElementById(id);
  const scenarios = {
    retail: {engage:["Invite a return visit",40],recognize:["Recognize visit progress",20]},
    hospitality: {engage:["Offer a future stay incentive",70],recognize:["Recognize guest progress",30]},
    services: {engage:["Invite a service discovery",50],recognize:["Recognize engagement progress",20]}
  };
  const evaluate = () => {
    const budget = Number(get("budget").value);
    const [proposal,cost] = scenarios[get("scenario").value][get("objective").value];
    const eligible = get("permission").checked;
    const valid = eligible && budget >= cost;
    get("recommendation").textContent = valid ? proposal : "No action";
    get("reason").textContent = !eligible ? "The fictional customer does not meet the eligibility rule." : budget < cost ? "The illustrative budget is below the proposed cost." : "The proposal fits the selected objective, eligibility and available promotional units.";
    get("cost").textContent = valid ? String(cost) : "0";
    get("state").textContent = valid ? "Proposed" : "Withheld";
  };
  get("budget").addEventListener("input", () => {get("budget-value").textContent = get("budget").value;});
  get("evaluate").addEventListener("click", evaluate);
  for (const id of ["scenario","objective","budget","permission"]) get(id).addEventListener("change", evaluate);
  evaluate();
})();
