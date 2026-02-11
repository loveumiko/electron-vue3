<template>
  <menuVersions>
    <div class="savelog-box">
      <div>
        <ul>
          <li>
            <h4>《文件管理》导出数据源路径：</h4>
            <div class="time">
              <span class="laber">时间：</span
              ><a-tag color="processing" class="tag-card">
                {{ saveLogList.time }}
              </a-tag>
            </div>
            <div>
              <span class="laber">路径：</span
              ><a-tag color="processing" class="tag-card">
                {{ saveLogList.name }}
              </a-tag>
            </div>
          </li>
          <li>
            <h4>《便签随机》导出数据源路径：</h4>
            <div class="time">
              <span class="laber">时间：</span
              ><a-tag color="processing" class="tag-card">
                {{ noteModeLogList.time }}
              </a-tag>
            </div>
            <div>
              <span class="laber">路径：</span
              ><a-tag color="processing" class="tag-card">
                {{ noteModeLogList.name }}
              </a-tag>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </menuVersions>
</template>

<script setup>
import menuVersions from '../../components/menuVersions.vue'
import { cmGetStore1 } from '../../common/utils.js'

const saveLogList = cmGetStore1('saveLogList') ?? '暂无下载...'
const noteModeLogList = cmGetStore1('noteModeLogList') ?? '暂无下载...'
</script>


<style scoped lang="scss">
.savelog-box {
  ul {
    margin: 0;
    padding: 0;
    li {
      padding: 15px;
      border-bottom: 2px solid rgb(249, 224, 170);
      .time {
        padding-bottom: 10px;
      }
      div {
        display: flex;
        align-items: center;
        .laber {
          width: 45px;
        }
      }
    }
  }
  .tag-card {
    white-space: pre-wrap;
    overflow-wrap: break-word;
    word-break: break-all;
    hyphens: auto;
  }
}
</style>
