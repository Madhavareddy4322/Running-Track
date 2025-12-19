const React = require('react');
const { View } = require('react-native');

function MapView(props) {
  return React.createElement(View, { ...props }, props.children);
}

function Polyline(props) {
  return React.createElement(View, { ...props });
}

const PROVIDER_GOOGLE = 'google';

module.exports = {
  default: MapView,
  Polyline,
  PROVIDER_GOOGLE,
};
