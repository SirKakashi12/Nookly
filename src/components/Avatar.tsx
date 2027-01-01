import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

type AvatarProps = { name: string; size?: number; imageUrl?: string | null; community?: boolean };
export default function Avatar({ name, size = 40, imageUrl, community = false }: AvatarProps) {
  const { colors } = useTheme();
  const initials = name.trim().split(/\\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: community ? 12 : size / 2, backgroundColor: colors.primary }]}>
      {imageUrl ? <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : <Text style={[styles.initials, { color: colors.onPrimary, fontSize: Math.max(12, size * 0.34) }]}>{initials || '?'}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({ avatar: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, initials: { fontWeight: '700' } });
