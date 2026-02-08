/**
 * NurtureByte Logic
 * Handles message processing, safety checks, and response generation.
 */

const MEDICAL_KEYWORDS = [
    "fever", "rash", "allergy", "allergies", "medicine", "medication",
    "drug", "doctor", "sick", "ill", "emergency", "breathing", "choking",
    "vomit", "diarrhea", "temperature", "pain", "hurt", "infection"
];

const RELEVANCE_KEYWORDS = [
    "food", "eat", "meal", "recipe", "diet", "weaning", "milk", "formula",
    "breakfast", "lunch", "dinner", "snack", "feed", "puree", "finger food",
    "nutrition", "baby", "toddler", "solid", "cooking", "prepare", "ingredients", "hungry"
];

const GREETING_KEYWORDS = ["hello", "hi", "hey", "greetings", "morning", "afternoon", "evening"];

const MEDICAL_RESPONSE = "I am a nutrition assistant and cannot provide medical advice. Please consult a pediatrician immediately for health concerns.";

const INITIAL_GREETING = "Hello! I'm NurtureByte, your Specialist Baby Nutrition & Weaning Consultant. I can help with meal ideas and feeding schedules. To give you the best advice, could you please tell me your baby's age?";

/**
 * Parses the user message and generates a response based on constraints and persona.
 * @param {string} message - The user's input message.
 * @param {Array} history - The chat history.
 * @returns {Promise<string>} - The bot's response.
 */
export async function processMessage(message, history) {
    const lowerMsg = message.toLowerCase();

    // 1. Medical Red Line Check
    if (MEDICAL_KEYWORDS.some(keyword => lowerMsg.includes(keyword))) {
        return MEDICAL_RESPONSE;
    }

    // 2. Greeting Check (if unrelated to food but friendly)
    const isGreeting = GREETING_KEYWORDS.some(k => lowerMsg.includes(k));
    const hasRelevance = RELEVANCE_KEYWORDS.some(k => lowerMsg.includes(k));

    if (isGreeting && !hasRelevance && lowerMsg.split(' ').length < 5) {
        return "Hello! I'm here to help with your baby's nutrition. Please let me know how old your baby is or ask for a meal plan!";
    }

    // 3. Age Detection Logic
    // Check if the current message is purely providing an age (e.g., "7 months", "1 year", "8")
    // Context: Did we just ask for age?
    const lastBotMessage = [...history].reverse().find(m => m.role === 'assistant');
    const askedForAge = lastBotMessage && lastBotMessage.content.includes("age");

    const ageMatch = lowerMsg.match(/(\d+)\s*(month?|yr|year?)/) || (askedForAge && lowerMsg.match(/\b\d+\b/));
    const isProvidingAge = !!ageMatch;

    // 4. Domain Relevance Check
    // If not providing age and no relevance keywords found, strict boundary.
    if (!hasRelevance && !isProvidingAge) {
        return "I specialize in baby nutrition and weaning. Please ask me about **meal ideas**, **feeding schedules**, or **recipes** for your little one.";
    }

    // 5. Contextual Age Check
    // Do we know the age from history or current message?
    const historyHasAge = history.some(msg => msg.role === 'user' && msg.content.match(/(\d+)\s*(month?|yr|year?)/));

    if (!historyHasAge && !isProvidingAge) {
        return "Could you please tell me your baby's age first? (e.g., \"8 months\" or \"1 year\"). This helps me provide safe, age-appropriate food recommendations.";
    }

    // 6. Response Generation (Mock Templates)

    // Acknowledge age if just provided
    if (isProvidingAge && !hasRelevance) {
        return `Got it! A ${ageMatch[0]} old baby has specific nutritional needs. I can suggest meals for **Breakfast**, **Lunch**, **Dinner**, or **Snacks**. What are you looking for?`;
    }

    if (lowerMsg.includes("breakfast")) {
        return `**Creamy Oatmeal with Apple & Cinnamon**
    
*   **Ingredients**:
    *   2 tbsp baby oats
    *   1/2 apple (steamed and pureed)
    *   Pinch of cinnamon
    *   Breast milk or formula to thin
*   **Preparation**:
    1.  Cook oats with water until soft.
    2.  Stir in apple puree and cinnamon.
    3.  Mix with milk to reach desired consistency.
*   **Expert Tip**: Oats are a great source of fiber and energy!`;
    }

    if (lowerMsg.includes("lunch") || lowerMsg.includes("dinner")) {
        return `**Sweet Potato & Lentil Mash**
    
*   **Ingredients**:
    *   1 small sweet potato
    *   1 tbsp red lentils (rinsed)
    *   1 tsp olive oil
*   **Preparation**:
    1.  Boil lentils and sweet potato cubes until tender (approx. 15 mins).
    2.  Drain and mash together with olive oil.
    3.  Cool before serving.
*   **Expert Tip**: Red lentils are easier to digest and rich in protein and iron.`;
    }

    if (lowerMsg.includes("snack")) {
        return `**Banana & Avocado Smash**
    
*   **Ingredients**:
    *   1/2 ripe banana
    *   1/4 ripe avocado
*   **Preparation**:
    1.  Mash the banana and avocado together until smooth.
    2.  Serve immediately.
*   **Expert Tip**: Avocado provides healthy fats crucial for brain development.`;
    }

    // If relevant but no specific meal requested
    return "That sounds delicious! I can help you plan a **Breakfast**, **Lunch**, or **Dinner**. Which meal would you like ideas for?";
}

export { INITIAL_GREETING };
