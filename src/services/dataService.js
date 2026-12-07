import { supabase, isSupabaseConfigured } from './supabaseClient';

/**
 * 根據天氣現象文字回傳對應的圖示 Emoji
 */
export function getWeatherEmoji(weatherText = '') {
  if (weatherText.includes('雷') || weatherText.includes('暴雨')) return '⛈️';
  if (weatherText.includes('雨')) return '🌧️';
  if (weatherText.includes('陰')) return '☁️';
  if (weatherText.includes('多雲')) return '⛅';
  if (weatherText.includes('晴')) return '☀️';
  return '🌤️';
}

/**
 * 取得全台最新天氣預報
 * 安全策略：前端僅讀取 Supabase 雲端快取 (latest_weather 檢視表)，
 * 不在瀏覽器端持有或直連 CWA API 金鑰。
 */
export async function fetchTaiwanWeather() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('天氣資料服務尚未完成連線設定，請稍後再試。');
  }

  try {
    const { data, error } = await supabase
      .from('latest_weather')
      .select('*');

    if (error) {
      throw new Error('無法取得最新天氣快取資料，請稍後再試。');
    }

    if (!data || data.length === 0) {
      throw new Error('目前尚無最新天氣快取資料，請等待排程同步完成。');
    }

    return data.map(row => ({
      locationName: row.location_name,
      weather: row.weather,
      pop: row.pop,
      minT: row.min_t,
      maxT: row.max_t,
      comfort: row.comfort,
      forecasts: row.forecasts || [],
      recordedAt: row.recorded_at,
      source: 'database'
    }));
  } catch (err) {
    console.warn('Supabase 天氣快取讀取異常:', err);
    throw new Error('天氣資料載入失敗，請稍後再試。');
  }
}

/**
 * 取得全台最新空氣品質 (AQI)
 * 讀取 Supabase 雲端快取 (latest_aqi 檢視表)
 */
export async function fetchTaiwanAqi() {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('latest_aqi')
      .select('*');

    if (error) {
      console.warn('讀取最新 AQI 資料失敗:', error);
      return [];
    }

    return (data || []).map(row => ({
      locationName: row.location_name,
      siteName: row.site_name,
      aqi: Number(row.aqi),
      status: row.status,
      pm25: row.pm25,
      pollutant: row.pollutant,
      recordedAt: row.recorded_at,
      source: 'database'
    }));
  } catch (err) {
    console.warn('抓取空氣品質異常:', err);
    return [];
  }
}
