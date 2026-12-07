// 轉發並保持相容性，前端統一透過 Supabase 資料庫快取取得天氣與 AQI 資料
export { 
  getWeatherEmoji, 
  fetchTaiwanWeather, 
  fetchTaiwanAqi
} from './dataService';
