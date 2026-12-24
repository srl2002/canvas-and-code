// Drawn covers for art categories that have no photos yet: colour first, ink on top.
const COVERS = {
  brush: (
    <>
      <g fill="none" strokeLinecap="round" strokeWidth="30" opacity=".78">
        <path stroke="#3fbf86" d="M52 78c48-26 92 20 140-4s82-10 110-20" />
        <path stroke="#8a63d8" d="M70 128c60-22 96 16 150-6s60-8 96-14" />
        <path stroke="#ff8a3d" d="M48 180c54-24 88 18 132-4s46-8 70-12" />
      </g>
      <g className="ink">
        <path fill="#e9c79a" d="m262 158 88-76 8 9-85 80z" />
        <path fill="#d9dde8" d="m246 172 16-14 11 13-15 15z" />
        <path fill="#ff8a3d" d="M246 172c-18 6-20 26-42 30 20 10 46 4 54-16z" />
      </g>
    </>
  ),
  pencil: (
    <g className="ink">
      <circle cx="292" cy="74" r="21" />
      <path d="M36 194c40-52 62-84 86-108 20 22 34 52 52 70 18-26 32-48 48-60 28 26 60 68 92 98M122 86c-4 24-12 34-8 58M222 96c4 20-2 30 6 50M30 206c80-7 170-4 262-6M58 218c60-5 110 0 176-4" />
      <path opacity=".5" d="m84 188 26-40m-10 42 26-42m-10 42 24-38m52 36 20-32m-6 32 22-34m-8 34 20-30" />
      <path fill="#18a999" d="m306 182 46-62 13 10-46 62z" />
      <path fill="#ff9fc0" d="m352 120 7-9c4-5 16 4 13 9l-7 10z" />
      <path fill="#e9c79a" d="m306 182-5 23 18-13z" />
    </g>
  ),
  easel: (
    <>
      <path fill="#fff" d="M118 44h166v122H118z" />
      <g opacity=".7">
        <path fill="#7fa9d6" d="M118 44h166v64c-40 14-70-12-104 0-24 8-40 4-62-2z" />
        <path fill="#f2c04e" d="M226 66a16 16 0 1 0 32 0 16 16 0 1 0-32 0" />
        <path fill="#2f9e5f" d="M118 128c34-30 62-22 88-4 24 16 50 2 78-10v52H118z" />
      </g>
      <g className="ink">
        <path d="M118 44h166v122H118zM201 44V22M104 174h194M142 174l-24 60M260 174l24 60M201 174v44" />
        <path fill="#a56b3f" d="M108 166h186v10H108z" />
      </g>
    </>
  ),
  drops: (
    <>
      <g opacity=".5">
        <path fill="#3c6fe0" d="M66 112c2-44 62-62 96-32s18 92-34 92-64-26-62-60z" />
        <path fill="#2ba6a0" d="M138 146c6-40 62-52 90-24s8 80-36 82-60-26-54-58z" />
        <path fill="#d8423a" d="M206 92c4-34 50-44 74-20s8 70-30 70-48-22-44-50z" />
        <path fill="#f2c04e" d="M258 158c2-26 36-36 56-18s8 54-22 54-36-14-34-36z" />
      </g>
      <g className="ink">
        <path fill="#3c6fe0" d="M330 52c12 18 17 25 17 35a17 17 0 0 1-34 0c0-10 5-17 17-35z" />
        <path fill="#2ba6a0" d="M64 186c8 12 11 17 11 23a11 11 0 0 1-22 0c0-6 3-11 11-23z" />
        <path fill="#d8423a" d="M196 26c6 10 9 14 9 19a9 9 0 0 1-18 0c0-5 3-9 9-19z" />
      </g>
    </>
  ),
};

export const Cover = ({ name }) => (
  <svg className="drawn" viewBox="0 0 400 250" aria-hidden="true">
    {COVERS[name] || COVERS.brush}
  </svg>
);
