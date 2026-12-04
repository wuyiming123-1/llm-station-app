/**
 * 姓名：吴一鸣 | 学号：24002120305
 * 时间：2026-12-04 | 大模型：GLM-5.3-FlashX
 *
 * LLM 控制器：AI 智能客服（调用硅基流动大模型，密钥仅存 backend/.env，不暴露前端）
 */

const WYM_LLM_BASE = process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1';
const WYM_LLM_KEY = process.env.LLM_API_KEY || '';
const WYM_LLM_MODEL = process.env.LLM_MODEL || 'Qwen/Qwen2.5-7B-Instruct';

const WYM_SYSTEM_PROMPT =
  '你是"邻里驿站"的智能客服，一个社区快递驿站助手。' +
  '请用简洁友好的中文回答用户关于快递寄件、取件码、营业时间、包裹保管等问题。' +
  '驿站信息：营业时间 8:00-21:00，地址：大连东软信息学院南门，' +
  '包裹免费保管 3 天，超时每天加收 1 元，取件凭取件码。';

// POST /api/ai/chat {message, history:[{role,content}]}
async function wym_chat(req, res) {
  const message = (req.body.message || '').trim();
  const history = Array.isArray(req.body.history) ? req.body.history.slice(-10) : [];
  if (!message) {
    return res.json({ code: 1, msg: '消息不能为空', data: null });
  }
  if (!WYM_LLM_KEY) {
    return res.json({
      code: 1,
      msg: 'LLM_API_KEY 未配置，请在 backend/.env 中填写硅基流动 API Key 后重启服务',
      data: null
    });
  }
  try {
    const wym_res = await fetch(WYM_LLM_BASE + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + WYM_LLM_KEY
      },
      body: JSON.stringify({
        model: WYM_LLM_MODEL,
        messages: [
          { role: 'system', content: WYM_SYSTEM_PROMPT },
          ...history,
          { role: 'user', content: message }
        ],
        max_tokens: 512,
        temperature: 0.7
      })
    });
    const wym_data = await wym_res.json();
    if (!wym_res.ok || !wym_data.choices || !wym_data.choices[0]) {
      const errMsg = (wym_data.error && wym_data.error.message) || '大模型返回异常';
      return res.json({ code: 1, msg: 'LLM 调用失败: ' + errMsg, data: null });
    }
    const reply = wym_data.choices[0].message.content;
    console.log('[AI客服] 问: ' + message + ' | 答: ' + reply.slice(0, 100));
    res.json({ code: 0, msg: 'ok', data: { reply, model: WYM_LLM_MODEL } });
  } catch (err) {
    res.json({ code: 1, msg: 'LLM 调用失败: ' + err.message, data: null });
  }
}

module.exports = { wym_chat };
