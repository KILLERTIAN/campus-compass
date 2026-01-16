// Simple test to verify AI service functionality
const { GeminiAIService } = require('./services/GeminiAIService.ts');

async function testAIService() {
  try {
    const aiService = GeminiAIService.getInstance();
    
    console.log('Testing AI Service...');
    
    // Test fallback response
    const fallbackResponse = aiService.getFallbackResponse('Where is CSE department?');
    console.log('Fallback Response:', fallbackResponse);
    
    // Test location intent extraction
    const intent = aiService.extractLocationIntent('How do I get to the library?');
    console.log('Location Intent:', intent);
    
    // Test suggestions
    const suggestions = aiService.getQuickSuggestions();
    console.log('Quick Suggestions:', suggestions);
    
    console.log('✅ AI Service tests passed!');
    
  } catch (error) {
    console.error('❌ AI Service test failed:', error);
  }
}

testAIService();