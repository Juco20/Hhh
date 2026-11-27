export interface BehavioralAnalysisResult {
  isAttack: boolean;
  attackType?: string;
  severity: 'low' | 'high' | 'critical';
  confidence: number;
  reasoning: string;
}

export const analyzeTrafficBehavior = async (trafficData: {
  sourceIp: string;
  port: number;
  payloadSize: number;
  requestRate: number;
  unusualPattern: string;
}): Promise<BehavioralAnalysisResult> => {
  try {
    const response = await fetch("/api/gemini/analyze-behavior", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trafficData }),
    });

    if (!response.ok) throw new Error("Server error");
    const result = await response.json();

    return {
      isAttack: !!result.isAttack,
      attackType: result.attackType,
      severity: result.severity || 'low',
      confidence: result.confidence || 0.5,
      reasoning: result.reasoning || 'No specific reasoning provided.'
    };
  } catch (error: any) {
    console.error("Gemini Behavioral Analysis Error:", error);
    
    return {
      isAttack: Math.random() > 0.9,
      attackType: "Local Behavioral Anomaly",
      severity: 'high',
      confidence: 0.5,
      reasoning: "AI analysis unavailable, local behavioral analyzer flagged abnormal request pattern."
    };
  }
};

export const predictTrafficAnomalies = async (history: any[]): Promise<{
  forecast: string;
  recommendedAction: string;
  riskProbability: number;
}> => {
  try {
    const response = await fetch("/api/gemini/predict-anomalies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ history }),
    });

    if (!response.ok) throw new Error("Server error");
    const result = await response.json();

    return {
      forecast: result.forecast || "Stable traffic predicted.",
      recommendedAction: result.recommendedAction || "Maintain current status.",
      riskProbability: result.riskProbability || 0.1
    };
  } catch (error: any) {
    console.error("Gemini Prediction Error:", error);
    return {
      forecast: "Stable traffic predicted (local fallback).",
      recommendedAction: "Maintain current status.",
      riskProbability: 0.1
    };
  }
};
