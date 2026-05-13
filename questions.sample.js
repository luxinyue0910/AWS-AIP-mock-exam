window.QUESTION_BANK = {
  "source": "Sample certification-style questions",
  "questionCount": 2,
  "questions": [
    {
      "number": 1,
      "category": "Practice",
      "stem": "A team needs a low-maintenance way to build a retrieval-based AI assistant over approved internal documents. Which design is the best fit?",
      "options": [
        {
          "key": "A",
          "text": "Use a managed knowledge base with vector retrieval and connect the model to that curated source."
        },
        {
          "key": "B",
          "text": "Ask the model to answer from memory and rely on prompt wording to prevent unsupported claims."
        },
        {
          "key": "C",
          "text": "Store documents in object storage only and search them manually for each request."
        },
        {
          "key": "D",
          "text": "Fine-tune a model before defining retrieval quality requirements."
        }
      ],
      "answer": [
        "A"
      ],
      "explanation": "Option A grounds model responses in an approved document source and keeps the retrieval workflow managed. The other options either rely too much on model memory, add manual work, or introduce fine-tuning before proving that retrieval is insufficient.",
      "zhExplanation": "正确答案是 A。托管知识库加向量检索可以让模型基于已批准文档作答，降低幻觉风险并减少运维工作。其他选项要么依赖模型记忆，要么需要人工处理检索，或者在没有证明必要性的情况下过早引入微调。"
    },
    {
      "number": 2,
      "category": "Practice",
      "stem": "A live chat application must show generated text as soon as it is available. Which approach best supports this requirement?",
      "options": [
        {
          "key": "A",
          "text": "Use a streaming model invocation API and forward partial tokens to the browser."
        },
        {
          "key": "B",
          "text": "Wait for the full answer, store it in a database, then ask the browser to poll every minute."
        },
        {
          "key": "C",
          "text": "Batch all requests and return results after the batch completes."
        },
        {
          "key": "D",
          "text": "Disable intermediate responses to reduce frontend state management."
        }
      ],
      "answer": [
        "A"
      ],
      "explanation": "Option A directly supports low perceived latency because users can see output as it is generated. The other choices wait for completion or intentionally delay the response, which does not meet live chat expectations.",
      "zhExplanation": "正确答案是 A。流式调用可以在模型生成 token 时立即把部分结果传给前端，用户不必等完整答案生成完。其他选项都会延迟展示结果，不适合实时聊天场景。"
    }
  ]
};

