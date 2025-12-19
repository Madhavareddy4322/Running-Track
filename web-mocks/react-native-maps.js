const React = require('react');
const { View } = require('react-native');

function MapView(props) {
  // Simple placeholder for web: render children inside a view
  return React.createElement(View, { ...props }, props.children);
}

function Polyline(props) {
  // No-op placeholder
  return React.createElement(View, { ...props });
}

const PROVIDER_GOOGLE = 'google';

module.exports = {
  default: MapView,
  Polyline,
  PROVIDER_GOOGLE,
};
