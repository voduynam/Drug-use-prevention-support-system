// Trong file màn hình ActivityHistoryScreen.js hoặc 1 file helper nhỏ
const getRiskLevelText = (riskLevel) => {
  const texts = {
    low: 'Nguy cơ thấp',
    moderate: 'Nguy cơ trung bình',
    high: 'Nguy cơ cao',
    severe: 'Nguy cơ nghiêm trọng',
  };
  return texts[riskLevel] || 'Chưa xác định';
};
