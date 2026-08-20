import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  Easing,
  runOnUI,
  runOnJS,
} from 'react-native-reanimated';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// --- Sub-components for the Logo ---

const ShieldIcon = () => (
  <Svg width={24} height={28} viewBox="0 0 24 28" className="mx-1">
    <Path
      d="M12,1 L22,5 L22,14 C22,20 17,25 12,27 C7,25 2,20 2,14 L2,5 Z"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
    <Path
      d="M12,8 L12,18 M7,13 L17,13"
      stroke="#E63946"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const PlusIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" className="ml-2">
    <Path
      d="M12,2 L12,22 M2,12 L22,12"
      stroke="#E63946"
      strokeWidth={3.5}
      strokeLinecap="round"
    />
  </Svg>
);

// --- Main Splash Screen Component ---

// onFinish: called once when the intro animation completes. When omitted the
// animation loops (original standalone behaviour). RootNavigator passes it to
// advance to Welcome/Auth after one full play.
export default function KnockMedicSplash({ onFinish }) {
  // ECG States
  const ecgOffset = useSharedValue(1400);
  const ecgStrokeWidth = useSharedValue(2);
  const ecgOpacity = useSharedValue(0); // Will be set to a low opacity
  
  // Typewriter Text States (Staggered chunks)
  const part1 = useSharedValue(0); // "Kn"
  const part2 = useSharedValue(0); // Shield ("o")
  const part3 = useSharedValue(0); // "ck"
  const part4 = useSharedValue(0); // "Medic"
  const part5 = useSharedValue(0); // Plus ("+")
  
  // Tagline & Master States
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(10);
  const masterOpacity = useSharedValue(1);

  const runAnimation = () => {
    'worklet';
    
    // Reset values
    ecgOffset.value = 1400;
    ecgStrokeWidth.value = 2;
    ecgOpacity.value = 0;
    part1.value = 0;
    part2.value = 0;
    part3.value = 0;
    part4.value = 0;
    part5.value = 0;
    taglineOpacity.value = 0;
    taglineTranslateY.value = 10;
    masterOpacity.value = 1;

    // 0.5s - 1.5s: ECG Line Draws (Low Opacity)
    ecgOpacity.value = withDelay(500, withTiming(0.3, { duration: 100 })); // Set to 0.3 for very low opacity
    ecgOffset.value = withDelay(500, withTiming(0, { duration: 1000, easing: Easing.inOut(Easing.ease) }));

    // 1.5s - 2.1s: Heartbeat Pulse x2
    ecgStrokeWidth.value = withDelay(1500, withSequence(
      withTiming(6, { duration: 150 }),
      withTiming(2, { duration: 150 }),
      withTiming(6, { duration: 150 }),
      withTiming(2, { duration: 150 })
    ));

    // 2.2s - 3.2s: Typewriter Logo Reveal
    part1.value = withDelay(2200, withTiming(1, { duration: 200 })); // Kn
    part2.value = withDelay(2400, withTiming(1, { duration: 200 })); // o (Shield)
    part3.value = withDelay(2600, withTiming(1, { duration: 200 })); // ck
    part4.value = withDelay(2800, withTiming(1, { duration: 300 })); // Medic
    part5.value = withDelay(3100, withTiming(1, { duration: 200 })); // + (Plus)

    // 3.3s - 3.9s: Tagline Fade In
    taglineOpacity.value = withDelay(3300, withTiming(0.8, { duration: 600, easing: Easing.inOut(Easing.ease) }));
    taglineTranslateY.value = withDelay(3300, withTiming(0, { duration: 600, easing: Easing.inOut(Easing.ease) }));

    // 4.2s - 4.8s: Master Fade Out
    masterOpacity.value = withDelay(4200, withTiming(0, { duration: 600, easing: Easing.inOut(Easing.ease) }, (finished) => {
      if (finished) {
        runOnJS(handleCycleEnd)();
      }
    }));
  };

  function startAnimation() {
    runOnUI(runAnimation)();
  }

  // One cycle done: hand off to navigation if connected, otherwise loop.
  function handleCycleEnd() {
    if (onFinish) onFinish();
    else startAnimation();
  }

  useEffect(() => {
    startAnimation();
  }, []);

  // --- Animated Props & Styles ---

  const ecgAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: ecgOffset.value,
    strokeWidth: ecgStrokeWidth.value,
    opacity: ecgOpacity.value,
  }));

  // Reusable style generator for the typewriter effect
  const typewriterStyle = (value) => useAnimatedStyle(() => ({
    opacity: value.value,
    transform: [{ translateY: (1 - value.value) * 5 }], // Subtle slide up as it types
  }));

  const part1Style = typewriterStyle(part1);
  const part2Style = typewriterStyle(part2);
  const part3Style = typewriterStyle(part3);
  const part4Style = typewriterStyle(part4);
  const part5Style = typewriterStyle(part5);

  const taglineAnimatedStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const masterContainerStyle = useAnimatedStyle(() => ({
    opacity: masterOpacity.value,
  }));

  return (
    <View className="flex-1 bg-black justify-center items-center">
      <Animated.View style={[masterContainerStyle]} className="flex-1 w-full justify-center items-center">
        
        {/* ECG Line (Low Opacity Background) */}
        <View className="absolute inset-0 justify-center items-center">
          <Svg width="100%" height="200" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <AnimatedPath
              d="M 0,100 L 150,100 L 170,90 L 190,100 L 210,110 L 230,20 L 250,180 L 270,100 L 300,80 L 320,100 L 1000,100"
              stroke="#E63946"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={1400}
              animatedProps={ecgAnimatedProps}
            />
          </Svg>
        </View>

        {/* Logo & Text Content */}
        <View className="items-center justify-center">
          
          <View className="flex-row items-center">
            {/* Part 1: K (green) + n */}
            <Animated.Text style={[part1Style]} className="text-[32px] font-semibold text-white tracking-tight">
              <Text className="text-[#2ECC71]">K</Text>n
            </Animated.Text>
            
            {/* Part 2: Shield (o) */}
            <Animated.View style={[part2Style]}>
              <ShieldIcon />
            </Animated.View>
            
            {/* Part 3: ck */}
            <Animated.Text style={[part3Style]} className="text-[32px] font-semibold text-white tracking-tight">
              ck
            </Animated.Text>

            {/* Part 4: Medic */}
            <Animated.Text style={[part4Style]} className="text-[32px] font-semibold text-white tracking-tight">
              Medic
            </Animated.Text>

            {/* Part 5: Plus Icon */}
            <Animated.View style={[part5Style]}>
              <PlusIcon />
            </Animated.View>
          </View>

          <Animated.Text style={[taglineAnimatedStyle]} className="text-sm text-gray-500 mt-3 tracking-wide">
            Rapid Care, Right There
          </Animated.Text>
          
        </View>

      </Animated.View>
    </View>
  );
}