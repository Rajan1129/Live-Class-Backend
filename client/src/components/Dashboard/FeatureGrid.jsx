import React from 'react'
import { APP_CONFIG } from '../../utils/constants'
import { FaVideo, FaComments, FaShieldAlt, FaUsers } from 'react-icons/fa'

const iconMap = {
  FaVideo,
  FaComments,
  FaShieldAlt,
  FaUsers,
}

const colorMap = {
  blue: 'bg-blue-100 text-blue-600',
  green: 'bg-green-100 text-green-600',
  purple: 'bg-purple-100 text-purple-600',
  indigo: 'bg-indigo-100 text-indigo-600',
}

const FeatureGrid = () => {
  const features = APP_CONFIG.FEATURES.slice(0, 4)

  return (
    <div className="mt-16 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {features.map((feature, index) => {
        const IconComponent = iconMap[feature.icon]

        return (
          <div
            key={index}
            className="bg-white rounded-xl p-6 shadow-md border border-gray-100"
          >
            <div
              className={`w-12 h-12 ${
                colorMap[feature.color] || 'bg-gray-100 text-gray-600'
              } rounded-xl flex items-center justify-center mb-4`}
            >
              {IconComponent && <IconComponent className="w-6 h-6" />}
            </div>

            <h4 className="font-semibold text-gray-900 mb-2">
              {feature.title}
            </h4>

            <p className="text-sm text-gray-600">
              {feature.shortDescription}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default FeatureGrid