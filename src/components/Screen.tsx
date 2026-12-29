import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type ViewProps,
} from 'react-native';

type ScreenProps = ViewProps & {
  scrollable?: boolean;
  scrollViewProps?: ScrollViewProps;
};

export default function Screen({
  children,
  scrollable = false,
  scrollViewProps,
  style,
  ...viewProps
}: ScreenProps) {
  if (scrollable) {
    return (
      <ScrollView
        {...scrollViewProps}
        contentContainerStyle={[
          styles.scrollContent,
          scrollViewProps?.contentContainerStyle,
        ]}
      >
        <View {...viewProps} style={[styles.container, style]}>
          {children}
        </View>
      </ScrollView>
    );
  }

  return (
    <View {...viewProps} style={[styles.container, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
