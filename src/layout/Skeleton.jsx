import React from 'react';

const skeletonKeyframes = `
@keyframes pulse {
  50% {
    opacity: .5;
  }
}
`;

const Skeleton = ({ width, height, className, style: customStyle }) => {
  const style = {
    width: width || '100%',
    height: height || '20px',
    backgroundColor: '#e0e0e0',
    borderRadius: '4px',
    animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    ...customStyle,
  };

  return (
    <>
      <style>{skeletonKeyframes}</style>
      <div style={style} className={className}></div>
    </>
  );
};

export default Skeleton;
