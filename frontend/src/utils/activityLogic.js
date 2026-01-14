import MemoryMatching from "../components/activities/level1/MemoryMatching";
import ConversationBuilder from "../components/activities/level1/ConversationBuilder";
import RoutineSequencing from "../components/activities/level1/RoutineSequencing";
import FacialExpressionMatch from "../components/activities/level1/FacialExpressionMatch";

import PECS from "../components/activities/level2/PECS";
import SoundObjectAssociation from "../components/activities/level2/SoundObjectAssociation";
import VisualSorting from "../components/activities/level2/VisualSorting";
import PatternGame from "../components/activities/level2/PatternGame";

import VisualTracking from "../components/activities/level3/VisualTracking";
import BodyPartId from "../components/activities/level3/BodyPartId";
import ObjectActionMatch from "../components/activities/level3/ObjectActionMatch";
import SingleStepInstruction from "../components/activities/level3/SingleStepInstruction";

import VisualChoiceBoard from "../components/activities/level4/VisualChoiceBoard.jsx";
import DailyLifeSimulation from "../components/activities/level4/DailyLifeSimulation.jsx";
import SensoryComfort from "../components/activities/level4/SensoryComfort.jsx";
import CaregiverPlay from "../components/activities/level4/CaregiverPlay.jsx";

/**
 * Returns a list of activities strictly tailored to the child's Autism Level.
 * Age is used to determine the difficulty of these specific activities.
 * 
 * @param {number} age - Child's age in years.
 * @param {string} level - "Level 1" to "Level 4".
 * @returns {Array} List of activity objects with {id, text, Component, config}.
 */
export function getRecommendedActivities(age, level) {
    console.log(`🟢 getRecommendedActivities called with age: ${age}, level: "${level}"`);

    let activities = [];
    const ageNum = Number(age);

    // Determine difficulty based on age
    let difficulty = "medium";
    if (ageNum <= 5) difficulty = "easy";
    else if (ageNum > 8) difficulty = "hard";

    const config = { difficulty };

    // Strict mapping per Level
    if (level === "Level 1") {
        activities = [
            { id: "memory", text: "Memory Matching Game (Pairs / Concentration)", Component: MemoryMatching, config },
            { id: "social", text: "Conversation Builder", Component: ConversationBuilder, config },
            { id: "sequencing", text: "Routine Sequencing Game", Component: RoutineSequencing, config },
            { id: "facial", text: "Facial Expression Match", Component: FacialExpressionMatch, config }
        ];
    } else if (level === "Level 2") {
        activities = [
            { id: "pecs", text: "Picture Exchange Communication (PECS – Digital)", Component: PECS, config },
            { id: "sound", text: "Sound–Object Association", Component: SoundObjectAssociation, config },
            { id: "sorting", text: "Visual Sorting Game", Component: VisualSorting, config },
            { id: "pattern", text: "Follow-the-Pattern Game", Component: PatternGame, config }
        ];
    } else if (level === "Level 3") {
        activities = [
            { id: "tracking", text: "Visual Tracking Path", Component: VisualTracking, config },
            { id: "body", text: "Body Part Identification", Component: BodyPartId, config },
            { id: "action", text: "Object–Action Matching", Component: ObjectActionMatch, config },
            { id: "instruction", text: "Single-Step Instruction Game", Component: SingleStepInstruction, config }
        ];
    } else if (level === "Level 4") {
        activities = [
            { id: "choice", text: "Visual Choice Board", Component: VisualChoiceBoard, config },
            { id: "simulation", text: "Daily Life Simulation", Component: DailyLifeSimulation, config },
            { id: "sensory", text: "Sensory Comfort Screen", Component: SensoryComfort, config },
            { id: "caregiver", text: "Caregiver-Guided Play", Component: CaregiverPlay, config }
        ];
    }

    // Safety fallback
    if (!activities.length) {
        activities = [
            { id: "memory", text: "Memory Matching", Component: MemoryMatching, config },
            { id: "sensory", text: "Sensory Comfort", Component: SensoryComfort, config },
            { id: "pattern", text: "Pattern Game", Component: PatternGame, config },
            { id: "sequencing", text: "Sequencing", Component: RoutineSequencing, config }
        ];
    }

    return activities;
}
