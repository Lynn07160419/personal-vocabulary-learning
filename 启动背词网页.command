#!/bin/zsh -l
cd "${0:A:h}" || exit 1
npm run start:local
if [[ $? -ne 0 ]]; then
  echo '启动失败。请查看上方错误；不要新建空数据库覆盖旧记录。'
  read '?按回车关闭…'
fi
